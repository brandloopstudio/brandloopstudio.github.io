# Reimplementación propia (solo imagen fija, dominio SALICON/MIT1003) de UNISAL
# (Droste, Jiao y Noble, ECCV 2020; código original bajo licencia Apache-2.0).
# Se escribe aparte para no ejecutar código descargado: solo se leen los pesos
# con torch.load(weights_only=True), que no ejecuta nada.
import sys
from collections import OrderedDict
import torch
from torch import nn
import torch.nn.functional as F


class DBN(nn.Module):
    """BatchNorm por dominio: solo se conserva el de SALICON (imágenes fijas)."""
    def __init__(self, n):
        super().__init__()
        self.bn_SALICON = nn.BatchNorm2d(n)

    def forward(self, x):
        return self.bn_SALICON(x)


def conv_bn(inp, oup, stride):
    return nn.Sequential(nn.Conv2d(inp, oup, 3, stride, 1, bias=False), nn.BatchNorm2d(oup), nn.ReLU6())


def conv_1x1_bn(inp, oup, bn=nn.BatchNorm2d):
    return nn.Sequential(nn.Conv2d(inp, oup, 1, 1, 0, bias=False), bn(oup), nn.ReLU6())


class InvRes(nn.Module):
    def __init__(self, inp, oup, stride, t, omit_stride=False, bn=nn.BatchNorm2d):
        super().__init__()
        self.stride = stride
        s = 1 if omit_stride else stride
        self.res = stride == 1 and inp == oup
        h = round(inp * t)
        if t == 1:
            self.conv = nn.Sequential(nn.Conv2d(h, h, 3, s, 1, groups=h, bias=False), bn(h), nn.ReLU6(),
                                      nn.Conv2d(h, oup, 1, 1, 0, bias=False), bn(oup))
        else:
            self.conv = nn.Sequential(nn.Conv2d(inp, h, 1, 1, 0, bias=False), bn(h), nn.ReLU6(),
                                      nn.Conv2d(h, h, 3, s, 1, groups=h, bias=False), bn(h), nn.ReLU6(),
                                      nn.Conv2d(h, oup, 1, 1, 0, bias=False), bn(oup))

    def forward(self, x):
        return x + self.conv(x) if self.res else self.conv(x)


class MobileNetV2(nn.Module):
    def __init__(self):
        super().__init__()
        cfg = [[1, 16, 1, 1], [6, 24, 2, 2], [6, 32, 3, 2], [6, 64, 4, 2], [6, 96, 3, 1], [6, 160, 3, 2], [6, 320, 1, 1]]
        f, c_in = [conv_bn(3, 32, 2)], 32
        for t, c, n, s in cfg:
            for i in range(n):
                f.append(InvRes(c_in, c, s, t, omit_stride=True) if i == 0 else InvRes(c_in, c, 1, t))
                c_in = c
        f.append(conv_1x1_bn(c_in, 1280))
        self.features = nn.Sequential(*f)

    def forward(self, x):
        f2 = f4 = None
        for i, m in enumerate(self.features):
            x = m(x)
            if i == 7:
                f4 = x
            elif i == 14:
                f2 = x
            if i > 0 and getattr(m, "stride", 1) != 1:
                x = x[..., ::2, ::2]
        return x, f2, f4


class UnisalStatic(nn.Module):
    def __init__(self):
        super().__init__()
        self.cnn = MobileNetV2()
        self.post_cnn = nn.Sequential(OrderedDict([("inv_res", InvRes(1280 + 16, 256, 1, 1))]))
        self.skip_2x = self.skip(160, 128)
        self.skip_4x = self.skip(64, 64)
        self.upsampling_2 = nn.Sequential(OrderedDict([("inv_res", InvRes(256 + 128, 128, 1, 2, bn=DBN))]))
        self.post_upsampling_2 = nn.Sequential(OrderedDict([("inv_res", InvRes(128 + 64, 64, 1, 2, bn=DBN))]))
        self.coarse_gaussians_salicon = nn.Parameter(torch.zeros(16, 2, 2))
        self.adaptation_salicon = nn.Sequential(nn.Conv2d(64, 1, 1, bias=True))
        self.smoothing_salicon = nn.Conv2d(1, 1, kernel_size=41, padding=0, bias=False)

    @staticmethod
    def skip(i, o):
        h = i * 2
        return nn.Sequential(OrderedDict([("expansion", conv_1x1_bn(i, h, DBN)), ("dropout", nn.Identity()),
                                          ("reduction", nn.Sequential(nn.Conv2d(h, o, 1), DBN(o)))]))

    def gauss(self, x):
        H, W = x.shape[-2], x.shape[-1]
        ys = torch.arange(H, dtype=x.dtype) / (H - 1)
        xs = torch.arange(W, dtype=x.dtype) / (W - 1)
        g = self.coarse_gaussians_salicon  # [16, y/x, mu/logstd]
        my, sy = g[:, 0, 0].view(16, 1, 1), torch.exp(g[:, 0, 1]).view(16, 1, 1)
        mx, sx = g[:, 1, 0].view(16, 1, 1), torch.exp(g[:, 1, 1]).view(16, 1, 1)
        gy = torch.exp(-(((ys.view(1, H, 1) - my) / sy) ** 2) / 2)
        gx = torch.exp(-(((xs.view(1, 1, W) - mx) / sx) ** 2) / 2)
        return (gy * gx * 6.0).unsqueeze(0).expand(x.shape[0], -1, -1, -1)

    def forward(self, img):
        f1, f2, f4 = self.cnn(img)
        f2, f4 = self.skip_2x(f2), self.skip_4x(f4)
        f1 = self.post_cnn(torch.cat((f1, self.gauss(f1)), 1))
        y = F.interpolate(f1, scale_factor=2.0, mode="bilinear", align_corners=False)
        y = self.upsampling_2(torch.cat((y, f2), 1))
        y = F.interpolate(y, scale_factor=2.0, mode="bilinear", align_corners=False)
        y = self.post_upsampling_2(torch.cat((y, f4), 1))
        y = self.adaptation_salicon(y)
        y = F.interpolate(y, size=(img.shape[-2], img.shape[-1]), mode="nearest")
        y = self.smoothing_salicon(F.pad(y, [20] * 4, mode="replicate"))
        b = y.shape[0]
        p = F.softmax(y.reshape(b, -1), dim=1).reshape(b, img.shape[-2], img.shape[-1])
        return p  # probabilidad de fijación por píxel; suma 1


def load(weights):
    m = UnisalStatic()
    sd = torch.load(weights, map_location="cpu", weights_only=True)
    mine = m.state_dict()
    use = {k: v for k, v in sd.items() if k in mine}
    missing = [k for k in mine if k not in use]
    bad = [k for k in use if use[k].shape != mine[k].shape]
    if missing or bad:
        raise SystemExit(f"faltan {missing[:10]} / forma distinta {bad[:10]}")
    m.load_state_dict(use, strict=True)
    return m.eval()


if __name__ == "__main__":
    m = load(sys.argv[1])
    x = torch.randn(1, 3, 384, 320)
    with torch.no_grad():
        p = m(x)
    print("salida", tuple(p.shape), float(p.sum()))
    torch.onnx.export(m, x, sys.argv[2], input_names=["image"], output_names=["saliency"],
                      dynamic_axes={"image": {2: "h", 3: "w"}, "saliency": {1: "h", 2: "w"}},
                      opset_version=17, dynamo=False)
    print("onnx listo")

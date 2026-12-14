# Modelo de atención de «¿Dónde mira la gente?»

`unisal_mit1003.onnx` es UNISAL (Droste, Jiao y Noble, *Unified Image and Video Saliency Modeling*, ECCV 2020),
con los pesos publicados por sus autores ya ajustados con MIT1003 (1003 imágenes vistas por 15 personas con
rastreador ocular, 3 segundos de vista libre). Licencia Apache-2.0: ver `LICENSE-UNISAL.txt`.
Código original: github.com/rdroste/unisal.

- Entrada `image`: 1×3×H×W, RGB normalizado con la media y desviación de ImageNet
  (0.485, 0.456, 0.406 / 0.229, 0.224, 0.225). H y W múltiplos de 32 (feed 4:5 → 384×320).
- Salida `saliency`: 1×H×W, probabilidad de fijación por píxel (suma 1).

`exportar_unisal.py` es nuestra reimplementación de la parte de imagen fija del modelo (sin el GRU de video)
para exportarlo a ONNX leyendo los pesos con `torch.load(weights_only=True)`:

    python exportar_unisal.py weights_ft_mit1003.pth unisal_mit1003.onnx

"""
Carga el dataset de animales de FiftyOne Zoo (open source, gratis)
Corre con: python scripts/seed_dataset.py
"""
import fiftyone as fo
import fiftyone.zoo as foz

# Open Images V7 tiene clases de animales — subconjunto pequeño
dataset = foz.load_zoo_dataset(
    "open-images-v7",
    split="validation",
    label_types=["detections"],
    classes=["Dog", "Cat", "Bird", "Horse", "Elephant"],
    max_samples=50,      # solo 50 para no saturar en dev
    dataset_name="wildlens_seed"
)

print(f"✅ Dataset cargado: {len(dataset)} muestras")
session = fo.launch_app(dataset)
input("Presiona Enter para cerrar...")
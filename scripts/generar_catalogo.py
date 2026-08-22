# /// script
# dependencies = []
# ///

import json
import os
import pathlib

def generar_catalogo_json(directorio="images", nombre_archivo="data/obras.json"):
    # Obtener la raíz del proyecto (un nivel arriba de scripts/ si se ejecuta desde scripts/)
    base_path = pathlib.Path(__file__).resolve().parent.parent if pathlib.Path(__file__).parent.name == "scripts" else pathlib.Path(".")
    ruta = base_path / directorio
    output_path = base_path / nombre_archivo
    # Buscamos archivos .webp que tengan el formato numérico (ej: 01.webp)
    archivos = sorted([f for f in ruta.iterdir() if f.suffix.lower() == ".webp"])
    
    if not archivos:
        print(f"No se encontraron archivos .webp en {ruta} para procesar.")
        return

    catalogo = []

    print(f"Generando catálogo para {len(archivos)} imágenes...")

    for i, archivo in enumerate(archivos, start=1):
        # Creamos una entrada siguiendo tu estándar exacto
        entrada = {
            "id": i,
            "title": f"Obra Sin Título {archivo.stem}", # Usa el número como título provisional
            "type": "Oleo",                    # Valor por defecto
            "img": f"./images/{archivo.name}",          # Ruta relativa estándar
            "desc": "Descripción pendiente de edición. Esta obra forma parte de la colección actual.",
            "meta": {
                "res": "Alta Resolución",
                "process": "Obra Original",
                "print": "Lienzo"                       # Valor por defecto
            }
        }
        if i in [9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,28,48,50,51,92,91,90,89,88,87,86]:
            entrada = {
                "id": i,
                "title": f"Obra Sin Título {archivo.stem}",
                "type": "Sumi-e",
                "img": f"./images/{archivo.name}",
                "desc": "Descripción pendiente de edición. Esta obra forma parte de la colección actual.",
                "meta": {
                    "res": "Alta Resolución",
                    "process": "Obra Original",
                    "print": "Lienzo"
                }
            }
        catalogo.append(entrada)

    # Guardar el archivo JSON con formato legible (indentado)
    try:
        output_path.parent.mkdir(parents=True, exist_ok=True)
        with open(output_path, "w", encoding="utf-8") as f:
            json.dump(catalogo, f, indent=4, ensure_ascii=False)
        print(f"✅ ¡Éxito! El archivo '{output_path}' ha sido generado.")
    except Exception as e:
        print(f"❌ Error al guardar el JSON: {e}")

if __name__ == "__main__":
    generar_catalogo_json()
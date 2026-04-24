# /// script
# dependencies = []
# ///

import json
import os
import pathlib

def generar_catalogo_json(directorio=".", nombre_archivo="galeria.json"):
    ruta = pathlib.Path(directorio)
    # Buscamos archivos .webp que tengan el formato numérico (ej: 01.webp)
    archivos = sorted([f for f in ruta.iterdir() if f.suffix.lower() == ".webp"])
    
    if not archivos:
        print("No se encontraron archivos .webp para procesar.")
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
        if i in [9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,28,48,50,5192.91,90,89,88,87,86]:
            entrada = {
                "id": i,
                "title": f"Obra Sin Título {archivo.stem}", # Usa el número como título provisional
                "type": "Sumi-e",                    # Valor por defecto
                "img": f"./images/{archivo.name}",          # Ruta relativa estándar
                "desc": "Descripción pendiente de edición. Esta obra forma parte de la colección actual.",
                "meta": {
                    "res": "Alta Resolución",
                    "process": "Obra Original",
                    "print": "Lienzo"                       # Valor por defecto
                }
            }
        catalogo.append(entrada)

    # Guardar el archivo JSON con formato legible (indentado)
    try:
        with open(nombre_archivo, "w", encoding="utf-8") as f:
            json.dump(catalogo, f, indent=4, ensure_ascii=False)
        print(f"✅ ¡Éxito! El archivo '{nombre_archivo}' ha sido generado.")
    except Exception as e:
        print(f"❌ Error al guardar el JSON: {e}")

if __name__ == "__main__":
    # Ejecuta el script en la carpeta donde están las imágenes o ajusta la ruta
    # Si tus imágenes están en una subcarpeta llamada 'images', úsala aquí:
    generar_catalogo_json(directorio="images/")
import os
from dotenv import load_dotenv
import cloudinary
import cloudinary.uploader
from fastapi import UploadFile, HTTPException

load_dotenv()

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    secure=True
)

def upload_image_to_cloudinary(file: UploadFile, folder: str = "toko-buket") -> str:
    try:
        result = cloudinary.uploader.upload(
            file.file,
            folder=folder,
            resource_type="image"
        )
        secure_url = result.get("secure_url")
        if not secure_url:
            raise ValueError("Cloudinary tidak mengembalikan URL gambar")
        return secure_url
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal mengunggah gambar ke Cloudinary: {str(e)}")
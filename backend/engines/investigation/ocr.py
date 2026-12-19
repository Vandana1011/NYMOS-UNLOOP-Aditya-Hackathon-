from pathlib import Path


def validate_image(image_path):
    """
    Check whether the supplied image path exists
    and points to a supported image file.
    """

    if not image_path:
        return {
            "status": "invalid_image_path"
        }

    path = Path(image_path)

    if not path.exists() or not path.is_file():
        return {
            "status": "image_not_found"
        }

    supported_formats = {".png", ".jpg", ".jpeg", ".webp"}

    if path.suffix.lower() not in supported_formats:
        return {
            "status": "unsupported_image_format"
        }

    return {
        "status": "valid_image",
        "image_path": str(path)
    }

import pytesseract

pytesseract.pytesseract.tesseract_cmd = (
    r"C:\Program Files\Tesseract-OCR\tesseract.exe"
)

def extract_text_from_image(image_path):
    """
    Extract readable text from an image using Tesseract OCR.
    """

    validation = validate_image(image_path)

    if validation["status"] != "valid_image":
        return validation

    try:
        from PIL import Image

        image = Image.open(image_path)
        extracted_text = pytesseract.image_to_string(image)

        return {
            "status": "success",
            "text": extracted_text.strip(),
            "image_path": str(image_path)
        }

    except Exception as error:
        return {
            "status": "ocr_failed",
            "message": str(error)
        }
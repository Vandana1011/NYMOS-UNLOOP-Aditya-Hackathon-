from PIL import Image
from backend.engines.investigation.ocr import (
    validate_image,
    extract_text_from_image
)


def test_valid_image(tmp_path):
    image_path = tmp_path / "sample.png"
    Image.new("RGB", (300, 100), "white").save(image_path)

    result = validate_image(image_path)

    assert result["status"] == "valid_image"


def test_missing_image():
    result = validate_image("missing_image.png")

    assert result["status"] == "image_not_found"


def test_unsupported_format(tmp_path):
    file_path = tmp_path / "sample.txt"
    file_path.write_text("test")

    result = validate_image(file_path)

    assert result["status"] == "unsupported_image_format"


def test_ocr_extracts_text(tmp_path):
    image_path = tmp_path / "sample.png"

    image = Image.new("RGB", (900, 300), "white")
    image.save(image_path)

    result = extract_text_from_image(image_path)

    assert result["status"] == "success"
    assert isinstance(result["text"], str)
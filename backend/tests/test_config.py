import pytest
from pydantic import ValidationError

from app.core.config import Settings


def test_allowed_origins_parses_exact_origins():
    settings = Settings(
        _env_file=None,
        allowed_origins="http://localhost:3000, https://example.com/",
    )
    assert settings.cors_origins == [
        "http://localhost:3000",
        "https://example.com",
    ]


def test_wildcard_origin_is_rejected():
    with pytest.raises(ValidationError):
        Settings(_env_file=None, allowed_origins="*")


def test_origin_with_path_is_rejected():
    with pytest.raises(ValidationError):
        Settings(_env_file=None, allowed_origins="https://example.com/app")

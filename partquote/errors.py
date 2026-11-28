class QuoteError(Exception):
    """A failure clients can handle by its stable error code."""

    def __init__(self, status: int, code: str, message: str) -> None:
        super().__init__(message)
        self.status = status
        self.code = code
        self.message = message


def busy() -> QuoteError:
    return QuoteError(429, "quote_capacity_reached", "All quote slots are busy. Retry shortly.")


def upload_too_large() -> QuoteError:
    return QuoteError(413, "upload_too_large", "The upload exceeds the configured size limit.")

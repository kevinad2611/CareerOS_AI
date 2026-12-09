import hashlib
import hmac
from datetime import UTC, datetime, timedelta
from urllib.parse import urlencode


def sign_vnpay_params(params: dict[str, str], hash_secret: str) -> str:
    sorted_items = sorted(
        (k, str(v))
        for k, v in params.items()
        if k not in ("vnp_SecureHash", "vnp_SecureHashType") and v != ""
    )
    query_str = urlencode(sorted_items)
    return hmac.new(
        hash_secret.encode("utf-8"),
        query_str.encode("utf-8"),
        hashlib.sha512,
    ).hexdigest()


def build_vnpay_checkout_url(
    *,
    tmn_code: str,
    hash_secret: str,
    payment_url: str,
    txn_ref: str,
    amount_vnd: int,
    return_url: str,
    ip_addr: str,
    order_info: str = "CareerOS AI Premium 1 Month",
) -> str:
    now = datetime.now(UTC)
    expire = now + timedelta(minutes=15)
    params = {
        "vnp_Version": "2.1.0",
        "vnp_Command": "pay",
        "vnp_TmnCode": tmn_code or "CAREEROS_SANDBOX",
        "vnp_Amount": str(amount_vnd * 100),
        "vnp_CreateDate": now.strftime("%Y%m%d%H%M%S"),
        "vnp_ExpireDate": expire.strftime("%Y%m%d%H%M%S"),
        "vnp_CurrCode": "VND",
        "vnp_IpAddr": ip_addr or "127.0.0.1",
        "vnp_Locale": "vn",
        "vnp_OrderInfo": order_info,
        "vnp_OrderType": "other",
        "vnp_ReturnUrl": return_url,
        "vnp_TxnRef": txn_ref,
    }
    signature = sign_vnpay_params(params, hash_secret or "dev_vnpay_secret")
    sorted_query = urlencode(sorted(params.items()))
    return f"{payment_url}?{sorted_query}&vnp_SecureHash={signature}"


def verify_vnpay_signature(params: dict[str, str], hash_secret: str) -> bool:
    received = params.get("vnp_SecureHash", "")
    if not received or not hash_secret:
        return False
    expected = sign_vnpay_params(params, hash_secret)
    return hmac.compare_digest(expected.lower(), received.lower())

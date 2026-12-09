import hashlib
import hmac
from urllib.parse import urlencode

import httpx


def sign_momo_raw(raw_signature: str, secret_key: str) -> str:
    return hmac.new(
        secret_key.encode("utf-8"),
        raw_signature.encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()


async def create_momo_checkout_url(
    *,
    partner_code: str,
    access_key: str,
    secret_key: str,
    endpoint: str,
    order_id: str,
    request_id: str,
    amount_vnd: int,
    return_url: str,
    ipn_url: str,
    order_info: str = "CareerOS AI Premium 1 Month",
) -> str:
    extra_data = ""
    request_type = "captureWallet"
    raw_sig = (
        f"accessKey={access_key}"
        f"&amount={amount_vnd}"
        f"&extraData={extra_data}"
        f"&ipnUrl={ipn_url}"
        f"&orderId={order_id}"
        f"&orderInfo={order_info}"
        f"&partnerCode={partner_code}"
        f"&redirectUrl={return_url}"
        f"&requestId={request_id}"
        f"&requestType={request_type}"
    )
    signature = sign_momo_raw(raw_sig, secret_key or "dev_momo_secret")

    if partner_code and access_key and secret_key:
        payload = {
            "partnerCode": partner_code,
            "requestId": request_id,
            "amount": amount_vnd,
            "orderId": order_id,
            "orderInfo": order_info,
            "redirectUrl": return_url,
            "ipnUrl": ipn_url,
            "lang": "vi",
            "extraData": extra_data,
            "requestType": request_type,
            "signature": signature,
        }
        try:
            async with httpx.AsyncClient(timeout=6.0) as client:
                resp = await client.post(endpoint, json=payload)
            if resp.status_code == 200:
                pay_url = resp.json().get("payUrl")
                if isinstance(pay_url, str) and pay_url:
                    return pay_url
        except httpx.HTTPError:
            pass

    query = urlencode(
        {
            "orderId": order_id,
            "requestId": request_id,
            "amount": str(amount_vnd),
            "signature": signature,
        }
    )
    return f"{endpoint}?{query}"


def verify_momo_ipn_signature(
    *,
    payload: dict[str, object],
    access_key: str,
    secret_key: str,
) -> bool:
    received = str(payload.get("signature") or "")
    if not received or not secret_key:
        return False

    raw_sig = (
        f"accessKey={access_key}"
        f"&amount={payload.get('amount', '')}"
        f"&extraData={payload.get('extraData', '')}"
        f"&message={payload.get('message', '')}"
        f"&orderId={payload.get('orderId', '')}"
        f"&orderInfo={payload.get('orderInfo', '')}"
        f"&orderType={payload.get('orderType', '')}"
        f"&partnerCode={payload.get('partnerCode', '')}"
        f"&payType={payload.get('payType', '')}"
        f"&requestId={payload.get('requestId', '')}"
        f"&responseTime={payload.get('responseTime', '')}"
        f"&resultCode={payload.get('resultCode', '')}"
        f"&transId={payload.get('transId', '')}"
    )
    expected = sign_momo_raw(raw_sig, secret_key)
    return hmac.compare_digest(expected.lower(), received.lower())


import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;

public class TestHash {
    public static void main(String[] args) throws Exception {
        String data = "vnp_Amount=59900000&vnp_Command=pay&vnp_CreateDate=20260621173955&vnp_CurrCode=VND&vnp_ExpireDate=20260621175455&vnp_IpAddr=127.0.0.1&vnp_Locale=vn&vnp_OrderInfo=MuaKhoaHoc1&vnp_OrderType=other&vnp_ReturnUrl=http://localhost:8080/api/payments/vnpay-return&vnp_TmnCode=ATFQR66T&vnp_TxnRef=20260621173955D61BE917&vnp_Version=2.1.0";
        String secret = "67IMZYDJI0AIO3YAPK8WWVSG77T5D0CF";
        Mac mac = Mac.getInstance("HmacSHA512");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA512"));
        byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        StringBuilder hexString = new StringBuilder();
        for (byte b : hash) {
            String hex = Integer.toHexString(0xff & b);
            if (hex.length() == 1) hexString.append("0");
            hexString.append(hex);
        }
        System.out.println("Expected: " + hexString.toString());
    }
}


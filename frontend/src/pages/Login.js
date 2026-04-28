import { GoogleLogin } from "@react-oauth/google";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { parsePhoneNumberFromString } from "libphonenumber-js";

import API from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { getCaptchaToken } from "../utils/recaptcha";
import "../styles.css";

export default function Login() {
  const { login } = useAuth();

  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState(null);
  const [otp, setOtp] = useState("");
  const [displayText, setDisplayText] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  const text = ">>> WELCOME GUYS <<<";

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setDisplayText(text.substring(0, i));
      i++;
      if (i > text.length) clearInterval(interval);
    }, 50);

    return () => clearInterval(interval);
  }, []);

  const validatePhone = () => {
    const fullPhone = `+${phone}`;

    const parsedNumber = parsePhoneNumberFromString(
      fullPhone,
      country?.countryCode?.toUpperCase()
    );

    if (!parsedNumber || !parsedNumber.isValid()) {
      alert("Enter valid phone number");
      return null;
    }

    return parsedNumber.number;
  };

  const handleGoogle = async (res) => {
    try {
      setLoading(true);

      const captcha = await getCaptchaToken("google_login");

      const r = await API.post("/auth/google", {
        token: res.credential,
        captcha,
      });

      login(r.data.token);
    } catch (err) {
      alert("Google login failed");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const sendOTP = async () => {
  try {
    setLoading(true);
    setMessage("");
    setMessageType("");

    const validPhone = validatePhone();
    if (!validPhone) return;

    const captcha = await getCaptchaToken("send_otp");

    const res = await API.post("/auth/send-otp", {
      phone: validPhone,
      captcha: captcha,
    });

    setMessage(res.data.message || "OTP sent successfully");
    setMessageType("success");
  } catch (err) {
    setMessage(err.response?.data?.detail || "OTP sending failed");
    setMessageType("error");
  } finally {
    setLoading(false);
  }
};

  const verifyOTP = async () => {
  try {
    setLoading(true);
    setMessage("");
    setMessageType("");

    const validPhone = validatePhone();
    if (!validPhone) return;

    if (!otp || otp.length < 4) {
      setMessage("Enter valid OTP");
      setMessageType("error");
      return;
    }

    const captcha = await getCaptchaToken("verify_otp");

    const res = await API.post("/auth/verify-otp", {
      phone: validPhone,
      otp: otp,
      captcha: captcha,
    });

    setMessage(res.data.message || "OTP verified successfully");
    setMessageType("success");

    login(res.data.token);
  } catch (err) {
    setMessage(err.response?.data?.detail || "OTP verification failed");
    setMessageType("error");
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="login-page">
      <div className="cyber-grid"></div>
      <div className="scan-line"></div>
      <div className="glow glow-one"></div>
      <div className="glow glow-two"></div>

      <motion.div
        className="login-container"
        initial={{ opacity: 0, y: 35 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
      >
        <h2 className="hacker-text">
          {displayText}
          <span className="cursor">|</span>
        </h2>

        <div className="login-card">
          <div className="card-header">
            <div className="shield">⬡</div>
            <h1>SECURE LOGIN</h1>
            <p>Blockchain Fake Profile Investigation System</p>
          </div>

          <div className="google-box">
            <GoogleLogin onSuccess={handleGoogle} onError={() => alert("Google login failed")} />
          </div>


          <PhoneInput
            country={"in"}
            value={phone}
            onChange={(value, countryData) => {
              setPhone(value);
              setCountry(countryData);
            }}
            enableSearch={true}
            inputClass="phone-input"
            buttonClass="phone-button"
            dropdownClass="phone-dropdown"
            containerClass="phone-container"
          />

          <button className="cyber-btn" onClick={sendOTP} disabled={loading}>
            {loading ? "PROCESSING..." : "SEND OTP"}
          </button>

          {message && (
            <div className={`login-message ${messageType}`}>
          {message}
            </div>
          )}

          <input
            className="otp-input"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            maxLength={6}
          />

          <button className="cyber-btn access-btn" onClick={verifyOTP} disabled={loading}>
            VERIFY & ACCESS
          </button>

          <p className="warning">
            Restricted investigative access. Unauthorized usage is monitored.
          </p>
        </div>
      </motion.div>
    </div>
  );
}

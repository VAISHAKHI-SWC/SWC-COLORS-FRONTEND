import { useEffect, useState } from "react";
import comingSoon from "../assets/ComingSoon.mp4";
import logo from "../assets/logo-white1.webp";
import "../CSS/comingSoon.css";

const ComingPage = () => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const targetDate = new Date("January 1, 2026 00:00:00").getTime();

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const diff = targetDate - now;

      if (diff <= 0) {
        clearInterval(interval);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="coming-wrapper">
      <video
        src={comingSoon}
        autoPlay
        loop
        muted
        playsInline
        className="coming-video"
      />

      <div className="overlay"></div>

      <div className="coming-content">
        <img src={logo} alt="Logo" className="coming-logo" />

        <h1 className="coming-title">Something Powerful is Coming Soon</h1>
        <p className="coming-tagline">Get Ready for the Next Big Thing</p>

        {/* COUNTDOWN BLOCK */}
        <div className="countdown">
          <div className="time-box">
            <span>{timeLeft.days}</span>
            <label>Days</label>
          </div>
          <div className="time-box">
            <span>{timeLeft.hours}</span>
            <label>Hours</label>
          </div>
          <div className="time-box">
            <span>{timeLeft.minutes}</span>
            <label>Minutes</label>
          </div>
          <div className="time-box">
            <span>{timeLeft.seconds}</span>
            <label>Seconds</label>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComingPage;

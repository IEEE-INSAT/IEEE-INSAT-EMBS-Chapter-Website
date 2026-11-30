import React from "react";
import "./footer.css";
import logoblack from "../../assets/logos/embs_horizontal_color.png"; // light theme
import logowhite from "../../assets/logos/embs_insat_sb_white.png"; // dark theme
import { MdLocationOn, MdMailOutline } from "react-icons/md";
import { FiPhoneCall } from "react-icons/fi";
import { FaQuestionCircle } from "react-icons/fa";

const Footer = (props) => {
  const { theme } = props;
  return (
    <footer className="footer-section">
      <div className="wrapper">
        <div className="footer-col">
          <img src={theme === "light" ? logoblack : logowhite} alt="IEEE EMBS INSAT Student Branch" />
        </div>

        <div className="footer-col">
          <p className="title">CONTACT US</p>
          <p className="body footerNav">
            <MdLocationOn
              style={{ fontSize: "1.1rem", position: "relative", top: "-4px" }}
            />
            INSAT Centre Urbain Nord BP 676 - 1080 Tunis Cedex{" "}
          </p>
          <p className="body footerNav">
            <FiPhoneCall /> (+216) 92 040 808
          </p>
          <p className="body footerNav">
            <MdMailOutline /> embs-insat@outlook.com
          </p>
          <p className="social-footer">
            <a
              href="https://www.facebook.com/EMBS.INSAT"
              target="_blank"
              rel="noopener noreferrer"
            >
              <i className="fab fa-facebook-f"></i>
            </a>
            <a
              href="https://www.instagram.com/ieee.embs.insat/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <i className="fab fa-instagram"></i>
            </a>
            <a href="https://www.linkedin.com/company/ieee-embs-insat-sb/about/" target="_blank" rel="noopener noreferrer">
              <i className="fab fa-linkedin-in"></i>
            </a>
          </p>
        </div>
        <div className="footer-col">
          <p className="title">NEED HELP</p>
          <p className="body footerNav">
            <FaQuestionCircle />FAQ{" "}
          </p>
          <p className="body footerNav">
           Help ?{" "}
          </p>
          
        </div>
      </div>
    </footer>
  );
};

export default Footer;

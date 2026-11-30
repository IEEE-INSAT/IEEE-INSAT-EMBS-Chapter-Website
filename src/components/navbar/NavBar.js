import React, { useState, useEffect } from "react";
import styled from "styled-components";
import Burger from "./Burger";
import ContextNavProvider from "./ContextNav";
import logoBlue from "../../assets/logos/embs_horizontal_color.png"; // light theme, after scrolling
import logoblack from "../../assets/logos/embs_horizontal_white.png"; // light theme, over the banner photo
import logowhite from "../../assets/logos/embs_horizontal_white.png"; // dark theme
import { Link } from "react-router-dom";

const Nav = styled.nav`
  width: 100%;
  height: ${({ posit }) => (posit ? "4.7rem" : "6.3rem")};
  padding: 0 1rem;
  display: fixe;
  justify-content: space-between;
  position: fixed;
  z-index: 99;
  left: 0px;
  ${"" /* Loun el navbar */}
  /* background-color: ${(props) =>
    props.posit ? "#fff" : "rgba(0, 0, 0, 0)"}; */
  
  /* transparent over the hero, frosted dark glass once you scroll */
  background-color: ${(props) => (props.posit ? "rgba(13, 10, 28, 0.72)" : "rgba(0, 0, 0, 0)")};
  backdrop-filter: ${(props) => (props.posit ? "blur(14px) saturate(140%)" : "none")};
  -webkit-backdrop-filter: ${(props) => (props.posit ? "blur(14px) saturate(140%)" : "none")};
  border-bottom: 1px solid ${(props) => (props.posit ? "rgba(236, 166, 244, 0.14)" : "transparent")};
  box-shadow: ${(props) => (props.posit ? "0 10px 30px -15px rgba(0, 0, 0, 0.8)" : "none")};

  transition: all 0.3s ease-in-out;
`;

const DefaultContainer = styled.div`
  width: 100%;
  padding: 0 0.75rem;
  margin: auto;

  /* Medium (md) */
  @media (min-width: 768px) {
    width: 750px;
    padding: 0 1rem;
  }

  /* Medium (md+) */
  @media (min-width: 992px) {
    width: 970px;
  }

  /* Large (lg) */
  @media (min-width: 1200px) {
    width: 1170px;
  }

  /* Large (lg) */
  @media (min-width: 1200px) {
    width: 1170px;
  }

  /* Large (lg) */
  @media (min-width: 1600px) {
    width: 100%;
    padding: 0 10rem;
  }
`;

const Container = styled(DefaultContainer)`
  height: 100%;
  display: flex;
  align-items: center;
`;

const Spacer = styled.div`
  flex: 1 1 0;
`;

const Logo = styled.img`
  height: 3.7rem;
`;

const NavBar = (props) => {
  const [headerShow, setHeaderShow] = useState(false);
  const { theme, themeToggler } = props;

  useEffect(() => {
    window.addEventListener("scroll", scrollEffect);
  });

  // Scroll effect
  const scrollEffect = (props) => {
    if (window.scrollY > 70) {
      setHeaderShow(true);
    } else {
      setHeaderShow(false);
    }
  };

  return (
    <Nav className="nav-style" posit={headerShow} theme={theme}>
      <ContextNavProvider>
        <Container>
          <Link to="/">
            <Logo
              src={
                theme === "light"
                  ? headerShow
                    ? logoBlue
                    : logoblack
                  : logowhite
              }
              alt="logo"
            />
          </Link>
          <Spacer />
          <Burger theme={theme} themeToggler={themeToggler} />
        </Container>
      </ContextNavProvider>
    </Nav>
  );
};

export default NavBar;

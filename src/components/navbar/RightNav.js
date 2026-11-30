import React, { useContext, useState, useEffect, useRef } from "react";
import styled from "styled-components";
import { NavLink, useLocation } from "react-router-dom";
import { FiChevronDown } from "react-icons/fi";
import { ContextNav } from "./ContextNav";

const UL = styled.ul`
  list-style: none;
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  margin: 0;
  a,
  button {
    text-decoration: none;
    font-size: 1.05rem;
    transition: all 0.3s ease-in-out;
    font-family: "Poppins", sans-serif;
  }

  @media (max-width: 768px) {
    padding: 5rem 1rem 0;
    margin-right: 0rem;
    align-items: stretch;
    flex-flow: column nowrap;
    background-color: rgba(20, 12, 34, 0.97);
    border-left: 1px solid rgba(236, 166, 244, 0.14);
    z-index: 19;
    position: fixed;
    transform: ${({ open }) => (open ? "translateX(0)" : "translateX(100%)")};
    top: 0;
    right: 0;
    height: 100vh;
    width: 260px;
    transition: transform 0.3s ease-in-out;
  }
`;

// Shared look for links and the "Our Work" button
const pill = `
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  color: rgba(255, 255, 255, 0.82);
  margin: 0 0.15rem;
  padding: 0.45rem 1rem;
  border-radius: 999px !important;
  border: 1px solid transparent;
  background: transparent;

  &:hover {
    color: #eca6f4;
    text-decoration: none;
  }

  &.active {
    color: #fff;
    background: rgba(236, 166, 244, 0.12);
    border-color: rgba(236, 166, 244, 0.32);
    box-shadow: 0 0 22px -6px rgba(152, 29, 151, 0.8);
  }

  @media (max-width: 768px) {
    margin-top: 0.6rem;
    color: #fff;
  }
`;

const StyledNavlink = styled(NavLink)`
  ${pill}
`;

const DropButton = styled.button`
  ${pill}
  cursor: pointer;
  outline: none;

  svg {
    transition: transform 0.25s;
    transform: ${({ $expanded }) => ($expanded ? "rotate(180deg)" : "none")};
  }
`;

const Dropdown = styled.div`
  position: relative;

  .menu {
    position: absolute;
    top: calc(100% + 0.6rem);
    left: 0;
    min-width: 190px;
    padding: 0.5rem;
    border-radius: 16px;
    background: rgba(20, 12, 34, 0.96);
    border: 1px solid rgba(236, 166, 244, 0.18);
    box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.8);
    backdrop-filter: blur(14px);
    opacity: ${({ $open }) => ($open ? 1 : 0)};
    visibility: ${({ $open }) => ($open ? "visible" : "hidden")};
    transform: ${({ $open }) => ($open ? "translateY(0)" : "translateY(-6px)")};
    transition: all 0.2s ease;
  }

  .menu a {
    display: block;
    padding: 0.6rem 0.9rem;
    border-radius: 10px;
    color: rgba(255, 255, 255, 0.85);
  }
  .menu a:hover,
  .menu a.active {
    color: #fff;
    background: rgba(236, 166, 244, 0.12);
    text-decoration: none;
  }

  /* phone menu: sub-links shown inline, indented */
  @media (max-width: 768px) {
    .menu {
      position: static;
      opacity: 1;
      visibility: visible;
      transform: none;
      background: transparent;
      border: none;
      box-shadow: none;
      padding: 0 0 0 1rem;
      display: ${({ $open }) => ($open ? "block" : "none")};
    }
  }
`;

// Menu order: Home · About · Our Work (Events, Activities) · Awards · Team · Contact
const Links = [
  { name: "Home", href: "/", exact: true },
  { name: "About", href: "/about" },
  {
    name: "Our Work",
    children: [
      { name: "Events", href: "/events" },
      { name: "Activities", href: "/activities" },
    ],
  },
  { name: "Awards", href: "/awards" },
  { name: "Team", href: "/team" },
  { name: "Contact", href: "/contact" },
];

const NavDropdown = ({ item, onNavigate }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const location = useLocation();
  const isActive = item.children.some((c) => location.pathname.startsWith(c.href));

  // close when clicking anywhere else
  useEffect(() => {
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <Dropdown
      ref={ref}
      $open={open}
      onMouseEnter={() => window.innerWidth > 768 && setOpen(true)}
      onMouseLeave={() => window.innerWidth > 768 && setOpen(false)}
    >
      <DropButton
        type="button"
        className={isActive ? "active" : ""}
        $expanded={open}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((o) => !o)}
      >
        {item.name} <FiChevronDown />
      </DropButton>
      <div className="menu" role="menu">
        {item.children.map((c) => (
          <NavLink
            key={c.href}
            to={c.href}
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onNavigate();
            }}
          >
            {c.name}
          </NavLink>
        ))}
      </div>
    </Dropdown>
  );
};

const RightNav = () => {
  const { open, setOpen } = useContext(ContextNav);
  return (
    <UL open={open}>
      {Links.map((e) =>
        e.children ? (
          <NavDropdown key={e.name} item={e} onNavigate={() => setOpen(false)} />
        ) : (
          <StyledNavlink key={e.href} exact={e.exact} onClick={() => setOpen(false)} to={e.href}>
            {e.name}
          </StyledNavlink>
        )
      )}
    </UL>
  );
};

export default RightNav;

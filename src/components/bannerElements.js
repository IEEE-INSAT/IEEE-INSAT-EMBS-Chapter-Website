import styled from "styled-components";

// Page header used on About / Activities / Awards / Team / Contact:
// the photo is dimmed and tinted with the palette so the title glows on top.
export const Wrapper = styled.div`
  position: relative;
  height: 52vh;
  min-height: 340px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;

  &::after {
    content: "";
    position: absolute;
    inset: 0;
    z-index: 1;
    background:
      radial-gradient(circle at 20% 25%, rgba(152, 29, 151, 0.5), transparent 55%),
      radial-gradient(circle at 85% 30%, rgba(122, 187, 223, 0.22), transparent 50%),
      linear-gradient(180deg, rgba(13, 10, 28, 0.35) 0%, rgba(13, 10, 28, 0.7) 60%, #0d0a1c 100%);
  }
`;

export const BgImage = styled.img`
  position: absolute;
  width: 100%;
  height: 100%;
  object-fit: cover;
  left: 0;
  top: 0;
  z-index: 0;
  filter: grayscale(0.35) brightness(0.55);
`;

export const Content = styled.div`
  position: relative;
  z-index: 2;
  padding: 4rem 1rem 0;
  text-align: center;
`;

export const pageTransition = {
  in: { opacity: 1 },
  out: { opacity: 0 },
};

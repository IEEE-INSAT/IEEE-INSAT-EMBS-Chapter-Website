import React from "react";
import { BrowserRouter as Router, Switch, Route } from "react-router-dom";
import NavBar from "./components/navbar/NavBar";
import Home from "./components/home/Home";
import About from "./components/about/About";
import Contact from "./components/contact/Contact";
import Footer from "./components/footer/Footer";
import "bootstrap/dist/css/bootstrap.min.css";
import { Container } from "react-bootstrap";
import ScrollToTop from "./components/ScrollToTop";
import { AnimatePresence } from "framer-motion";
import { EventsPage, ActivitiesPage } from "./components/activities2/Activities";
import TeamPage from "./components/team/TeamPage";
import Awards from "./components/awards/Awards";
// Must stay the LAST import: the dark design overrides the older page styles.
import "./css/theme.css";

// The site is dark-mode only.
const theme = "dark";

// Soft glowing blobs behind every page (styles in css/theme.css)
const Aura = () => (
  <div className="aura" aria-hidden="true">
    <span className="a1" />
    <span className="a2" />
    <span className="a3" />
  </div>
);

function App() {
  return (
    <div className="App">
      <Aura />
      <Router>
        <ScrollToTop />
        <Container>
          <NavBar theme={theme} />
        </Container>
        <AnimatePresence>
          <Switch>
            <Route exact path="/" component={Home} />
            <Route exact path="/about" component={About} />
            <Route exact path="/events" component={EventsPage} />
            <Route exact path="/activities" component={ActivitiesPage} />
            <Route exact path="/awards" component={Awards} />
            <Route exact path="/team" component={TeamPage} />
            <Route exact path="/contact" component={Contact} />
          </Switch>
        </AnimatePresence>
        <Footer theme={theme} />
      </Router>
    </div>
  );
}

export default App;

import { useState } from "react";
import { Cta } from "./components/Cta";
import { FAQ } from "./components/FAQ";
import { Features } from "./components/Features";
import { Footer } from "./components/Footer";
import { Hero } from "./components/Hero";
import { HowItWorks } from "./components/HowItWorks";
import { Navbar } from "./components/Navbar";
import { Pricing } from "./components/Pricing";
// import { ScrollToTop } from "./components/ScrollToTop";
import { Services } from "./components/Services";
import { Sponsors } from "./components/Sponsors";
import { Team } from "./components/Team";
// import { ChatAi } from "./components/ChatAi";
import { FloatingActions } from "./components/FloatingActions";
import "./App.css";

function App() {
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <>
      <Navbar />
      <Hero />
      <Sponsors />
      {/* <About /> */}
      <HowItWorks />
      <Features />
      <Services />
      <Cta />
      {/* <Testimonials /> */}
      <Team />
      <Pricing />
      {/* <Newsletter /> */}
      <FAQ onAskChatbot={() => setIsChatOpen(true)} />
      <Footer />
      <FloatingActions
        isChatOpen={isChatOpen}
        onChatOpenChange={setIsChatOpen}
      />
    </>
  );
}

export default App;

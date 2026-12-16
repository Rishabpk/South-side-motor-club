import About from "../components/About";
import Apply from "../components/Apply";
import Events from "../components/Events";
import Hero from "../components/Hero";

export default function Home({ notify }) {
  return (
    <>
      <Hero />
      <About />
      <Events notify={notify} />
      <Apply notify={notify} />
    </>
  );
}

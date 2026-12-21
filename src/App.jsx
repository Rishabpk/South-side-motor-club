import { useEffect } from "react";
import Footer from "./components/Footer";
import Nav from "./components/Nav";
import Toast from "./components/Toast";
import { useRoute } from "./hooks/useRoute";
import { useToast } from "./hooks/useToast";
import EventPage from "./pages/EventPage";
import GaragePage from "./pages/GaragePage";
import Home from "./pages/Home";
import JoinPage from "./pages/JoinPage";

// To add a page: create it in src/pages and list it here. Its route is "#/<key>" (or "#/<key>/<param>").
const PAGES = { garage: GaragePage, event: EventPage, join: JoinPage };

export default function App() {
  const { name, param } = useRoute();
  const [message, notify] = useToast();
  const Page = PAGES[name] ?? Home;

  // New page: start at the top. Home with a section link (#events): scroll to that section.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    const target = name === "" && id ? document.getElementById(id) : null;
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [name, param]);

  return (
    <>
      <Nav />
      <main>
        <Page notify={notify} param={param} />
      </main>
      <Footer />
      <Toast message={message} />
    </>
  );
}

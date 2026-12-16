import { useEffect } from "react";
import AdminPage from "./admin/AdminPage";
import Footer from "./components/Footer";
import Nav from "./components/Nav";
import Toast from "./components/Toast";
import { useRoute } from "./hooks/useRoute";
import { useToast } from "./hooks/useToast";
import GaragePage from "./pages/GaragePage";
import Home from "./pages/Home";

// To add a page: create it in src/pages and list it here. Its route is "#/<key>".
const PAGES = { garage: GaragePage, admin: AdminPage };

export default function App() {
  const route = useRoute();
  const [message, notify] = useToast();
  const Page = PAGES[route] ?? Home;

  // New page: start at the top. Home with a section link (#events): scroll to that section.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    const target = route === "" && id ? document.getElementById(id) : null;
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [route]);

  return (
    <>
      <Nav />
      <main>
        <Page notify={notify} />
      </main>
      <Footer />
      <Toast message={message} />
    </>
  );
}

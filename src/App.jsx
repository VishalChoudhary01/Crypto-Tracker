import { Provider } from "react-redux";
import { BrowserRouter as Router, Route, Routes, useLocation } from "react-router";
import { store } from "./app/store";
import Navbar from "./components/Navbar";
import CoinTable from "./components/CoinTable";
import Trending from "./pages/Trending";
import SavedCoin from "./pages/SavedCoin";
import DetailsCryptoModal from "./pages/DetailsCryptoModal";
import Footer from "./components/Footer";
import SmoothScroll from "./components/SmoothScroll";

const pageBackdropAssets = {
  top: {
    desktop: "https://images.unsplash.com/photo-1773266110858-acb9b6c43b15?auto=format&fit=crop&crop=entropy&w=2200&q=82",
    tablet: "https://images.unsplash.com/photo-1773266110858-acb9b6c43b15?auto=format&fit=crop&crop=entropy&w=1500&q=80",
    mobile: "https://images.unsplash.com/photo-1773266110858-acb9b6c43b15?auto=format&fit=crop&crop=entropy&w=960&q=78",
  },
  trending: {
    desktop: "https://images.unsplash.com/photo-1782330389895-e9c5c7101f60?auto=format&fit=crop&crop=entropy&w=2200&q=82",
    tablet: "https://images.unsplash.com/photo-1782330389895-e9c5c7101f60?auto=format&fit=crop&crop=entropy&w=1500&q=80",
    mobile: "https://images.unsplash.com/photo-1782330389895-e9c5c7101f60?auto=format&fit=crop&crop=entropy&w=960&q=78",
  },
  saved: {
    desktop: "https://images.unsplash.com/photo-1755010062224-c00c4623490d?auto=format&fit=crop&crop=entropy&w=2200&q=82",
    tablet: "https://images.unsplash.com/photo-1755010062224-c00c4623490d?auto=format&fit=crop&crop=entropy&w=1500&q=80",
    mobile: "https://images.unsplash.com/photo-1755010062224-c00c4623490d?auto=format&fit=crop&crop=entropy&w=960&q=78",
  },
};

function PageBackdrop({ page }) {
  const image = pageBackdropAssets[page];

  return (
    <div className={`app-page-backdrop app-page-backdrop--${page}`} aria-hidden="true">
      <picture>
        <source media="(max-width: 640px)" srcSet={image.mobile} />
        <source media="(max-width: 1024px)" srcSet={image.tablet} />
        <img
          src={image.desktop}
          alt=""
          loading="eager"
          fetchPriority="high"
          decoding="async"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
      </picture>
    </div>
  );
}

function AppLayout() {
  const { pathname } = useLocation();
  const page = pathname === "/trending"
    ? "trending"
    : pathname === "/savedcoins"
      ? "saved"
      : "top";

  return (
    <>
      <SmoothScroll />
      <div className="app-shell flex min-h-screen flex-col">
        <Navbar />
        <PageBackdrop page={page} />
        <main className="app-main mx-auto w-full max-w-[1440px] flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          <Routes>
            <Route path="/" element={<CoinTable />} />
            <Route path="/trending" element={<Trending />} />
            <Route path="/savedcoins" element={<SavedCoin />} />
          </Routes>
        </main>
        <Footer />
        <DetailsCryptoModal />
      </div>
    </>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <Router>
        <AppLayout />
      </Router>
    </Provider>
  );
}

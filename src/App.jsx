import { Provider } from "react-redux";
import { BrowserRouter as Router, Route, Routes } from "react-router";
import { store } from "./app/store";
import Navbar from "./components/Navbar";
import CoinTable from "./components/CoinTable";
import Trending from "./pages/Trending";
import SavedCoin from "./pages/SavedCoin";
import DetailsCryptoModal from "./pages/DetailsCryptoModal";
import Footer from "./components/Footer";
import SmoothScroll from "./components/SmoothScroll";

export default function App() {
  return <Provider store={store}><Router><SmoothScroll /><div className="app-shell flex min-h-screen flex-col">
    <Navbar />
    <main className="app-main mx-auto w-full max-w-[1440px] flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
      <Routes><Route path="/" element={<CoinTable/>}/><Route path="/trending" element={<Trending/>}/><Route path="/savedcoins" element={<SavedCoin/>}/></Routes>
    </main>
    <Footer />
    <DetailsCryptoModal />
  </div></Router></Provider>;
}
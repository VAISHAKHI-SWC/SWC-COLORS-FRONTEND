// import Colors from "./components/Colors";
import { Route, Routes } from "react-router";
import Footer from "./components/Footer";
import Header from "./components/Header";
import Home from "./pages/Home";
import Count from "./pages/Count";
// import Loader from "./components/Loader";
// import Marquee from "./components/Marquee";

const App = () => {
  return (
    <>
      <Header />
      <Routes>
        {/* <Marquee /> */}

        {/* <Loader /> */}
        {/* <Colors /> */}
        <Route path="/" element={<Home />} />
        <Route path="/count" element={<Count />} />

        {/* <Count /> */}
      </Routes>
      <Footer />
    </>
  );
};

export default App;

// import ComingPage from "./components/ComingPage";

// const App = () => {
//   return (
//     <>
//       <ComingPage />
//     </>
//   );
// };

// export default App;

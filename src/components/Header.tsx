import "../CSS/navbar.css";
import logo from "../assets/logo-white1.webp";

const Header = () => {
  return (
    <div>
      <nav
        className="navbar navbar-expand-lg gradient-navbar curved-navbar fixed-top shadow-sm    
"
        style={{ borderRadius: "0px 0px 55px 55px" }}
      >
        <div className="container-fluid">
          {/* <a className="navbar-brand nav-logo" href="/">
            Navbar
          </a> */}
          <img src={logo} style={{ height: "60px" }} alt="" />

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarSupportedContent"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="navbarSupportedContent">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0"></ul>

            <div className="d-flex">
              <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                <li className="nav-item">
                  <a className="nav-link animated-link active" href="#">
                    Home
                  </a>
                </li>

                <li className="nav-item">
                  <a className="nav-link animated-link" href="#">
                    Link
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </nav>
    </div>
  );
};

export default Header;

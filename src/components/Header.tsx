import { Link, NavLink } from "react-router";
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
          <Link to="/">
            <img src={logo} style={{ height: "60px" }} alt="" />
          </Link>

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
                  <NavLink
                    className={({ isActive }) =>
                      isActive
                        ? "nav-link animated-link active"
                        : "nav-link animated-link"
                    }
                    to="/"
                    end
                  >
                    Home
                  </NavLink>
                </li>

                <li className="nav-item">
                  <NavLink
                    to="/count"
                    className={({ isActive }) =>
                      isActive
                        ? "nav-link animated-link active"
                        : "nav-link animated-link"
                    }
                  >
                    Count
                  </NavLink>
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

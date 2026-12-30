import { Link, useLocation } from "react-router";

import styles from "./Header.module.css";

const Header = () => {
  const location = useLocation();

  // 지금 보관함에 있나?
  const isLibrary = location.pathname === "/library";

  return (
    <header className={styles.header}>
      <Link to="/">
        <img alt="Promnive 홈" src="/logo.svg" className={styles.image} />
      </Link>
      <Link to="/library" className={styles.iconLink}>
        <img
          src={isLibrary ? "/icons/bookmark-fill.svg" : "/icons/bookmark.svg"}
          alt="보관함"
        />
      </Link>
    </header>
  );
};
export default Header;

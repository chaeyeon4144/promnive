import { Link } from "react-router";
import styles from "./Header.module.css";

const Header = () => {
  return (
    <header className={styles.header}>
      <Link to="/">
        <img alt="Promnive 홈" src="/logo.svg" className={styles.image} />
      </Link>
      <Link to="/library" className={styles.iconLink}>
        <img src="/icons/bookmark.svg" alt="보관함" />
      </Link>
    </header>
  );
};
export default Header;

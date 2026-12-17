import styles from "./Step.module.css";

const Step = ({ number, text, children }) => {
  return (
    <li className={styles.step}>
      <span className={styles.tab}>{number}</span>
      <div className={styles.content}>
        <span className={styles.text}>{text}</span>
        {children}
      </div>
    </li>
  );
};
export default Step;

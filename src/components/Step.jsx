import styles from "./Step.module.css";

const Step = ({ number, text }) => {
  return (
    <li className={styles.step}>
      <span className={styles.tab}>{number}</span>
      <span className={styles.text}>{text}</span>
    </li>
  );
};
export default Step;

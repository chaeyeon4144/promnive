import styles from "./Card.module.css";

const Card = ({ image, title, summary, topic, creatorName }) => {
  return (
    <article className={styles.card}>
      <img className={styles.image} alt={`${title} 결과 예시`} src={image} />
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.summary}>{summary}</p>
      <p className={styles.meta}>
        {topic} · {creatorName}
      </p>
    </article>
  );
};
export default Card;

"""Exemplo clássico de word count no cluster."""

from pyspark.sql import SparkSession


def main() -> None:
    spark = SparkSession.builder.appName("WordCount").getOrCreate()
    sc = spark.sparkContext

    text = [
        "licitehoje data engineering spark cluster",
        "pyspark docker compose spark cluster",
        "rag pdfs pipelines data engineering",
    ]

    counts = (
        sc.parallelize(text)
        .flatMap(lambda line: line.split())
        .map(lambda w: (w.lower(), 1))
        .reduceByKey(lambda a, b: a + b)
        .collect()
    )

    for word, count in sorted(counts, key=lambda x: (-x[1], x[0])):
        print(f"{word}: {count}")

    spark.stop()


if __name__ == "__main__":
    main()

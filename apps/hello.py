"""Job de smoke test do cluster PySpark."""

from pyspark.sql import SparkSession


def main() -> None:
    spark = (
        SparkSession.builder.appName("HelloPySpark")
        .getOrCreate()
    )

    n = spark.range(1_000_000).count()
    print(f"Spark está funcionando! range(1_000_000).count() = {n}")

    # Preview de DataFrame simples
    df = spark.createDataFrame(
        [(1, "alpha"), (2, "beta"), (3, "gamma")],
        ["id", "label"],
    )
    df.show()

    spark.stop()


if __name__ == "__main__":
    main()

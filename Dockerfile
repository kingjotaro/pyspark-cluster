# Imagem oficial Apache Spark 4.1.2 (Python 3 + Java 17)
FROM apache/spark:4.1.2-scala2.13-java17-python3-ubuntu

USER root

RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    vim \
    git \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt /opt/spark/requirements.txt
RUN pip3 install --no-cache-dir -r /opt/spark/requirements.txt

ENV SPARK_HOME=/opt/spark
ENV PATH=$SPARK_HOME/bin:$SPARK_HOME/sbin:$PATH
ENV PYTHONPATH=/opt/spark/python
ENV SPARK_NO_DAEMONIZE=true

# Diretórios de dados, apps e event logs
RUN mkdir -p /opt/spark/data /opt/spark/apps /opt/spark/spark-events \
    && chown -R spark:spark /opt/spark/data /opt/spark/apps /opt/spark/spark-events

COPY conf/spark-defaults.conf $SPARK_HOME/conf/spark-defaults.conf
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh && chown spark:spark /entrypoint.sh

USER spark

ENTRYPOINT ["/entrypoint.sh"]

# Izvajalna slika za Render. Aplikacije NE gradi: v CI job "build" ustvari app.jar,
# job "deploy" ga prenese kot artefakt in ga samo zapakira v to sliko.
FROM eclipse-temurin:21-jre

WORKDIR /app

# aplikacija ne teče kot root (Trivy DS-0002, Semgrep missing-user); na disk ne piše, zato lastništvo ni potrebno
RUN groupadd --system app && useradd --system --gid app --no-create-home --shell /usr/sbin/nologin app
COPY app.jar app.jar
USER app

# Render nastavi PORT; Spring ga prebere prek server.port=${PORT:8080}
EXPOSE 8080
ENV JAVA_OPTS="-XX:MaxRAMPercentage=75 -XX:+UseSerialGC"

CMD ["sh", "-c", "exec java $JAVA_OPTS -jar app.jar"]

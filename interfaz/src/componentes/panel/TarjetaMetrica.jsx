function TarjetaMetrica({
    titulo,
    valor,
    descripcion,
    tipo = "normal"
}) {
    return (
        <article
            className={`tarjeta-metrica tarjeta-metrica--${tipo}`}
        >
            <span className="tarjeta-metrica__titulo">
                {titulo}
            </span>

            <strong className="tarjeta-metrica__valor">
                {valor}
            </strong>

            <span className="tarjeta-metrica__descripcion">
                {descripcion}
            </span>
        </article>
    );
}


export default TarjetaMetrica;
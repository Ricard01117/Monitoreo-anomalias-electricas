function TablaAnomalias({
    anomalias,
    mostrarLimite = false
}) {
    const datos = mostrarLimite
        ? anomalias.slice(0, 5)
        : anomalias;


    if (datos.length === 0) {
        return (
            <div className="sin-datos">
                No existen anomalías registradas.
            </div>
        );
    }


    return (
        <div className="tabla-contenedor">
            <table className="tabla">
                <thead>
                    <tr>
                        <th>
                            Medidor
                        </th>

                        <th>
                            Consumo
                        </th>

                        <th>
                            Desviación
                        </th>

                        <th>
                            Gravedad
                        </th>

                        <th>
                            Estado
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {datos.map(
                        (anomalia) => (
                            <tr key={anomalia.id}>
                                <td>
                                    MED-{String(
                                        anomalia.medidor_id
                                    ).padStart(
                                        3,
                                        "0"
                                    )}
                                </td>

                                <td>
                                    {anomalia.valor_actual}
                                </td>

                                <td>
                                    {anomalia.porcentaje_desviacion} %
                                </td>

                                <td>
                                    <span
                                        className={
                                            anomalia.gravedad === "CRITICO"
                                                ? "insignia insignia--critica"
                                                : "insignia insignia--advertencia"
                                        }
                                    >
                                        {anomalia.gravedad}
                                    </span>
                                </td>

                                <td>
                                    {anomalia.estado}
                                </td>
                            </tr>
                        )
                    )}
                </tbody>
            </table>
        </div>
    );
}


export default TablaAnomalias;
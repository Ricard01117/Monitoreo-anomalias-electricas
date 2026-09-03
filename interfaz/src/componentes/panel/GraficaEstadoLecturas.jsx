import {
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip
} from "recharts";


function GraficaEstadoLecturas({
    porcentajeNormal = 0,
    claveActualizacion = 0
}) {

    const normales =
        Math.max(
            0,
            Math.min(
                100,
                Number(porcentajeNormal) || 0
            )
        );


    const fueraPatron =
        Math.max(
            0,
            100 - normales
        );


    const datos = [
        {
            nombre: "Normales",
            valor: normales
        },
        {
            nombre: "Fuera del patrón",
            valor: fueraPatron
        }
    ];


    return (
        <article className="bloque">

            <div className="bloque__titulo">

                <div>

                    <h3>
                        Estado de las lecturas
                    </h3>

                    <p>
                        Porcentaje de registros dentro del comportamiento esperado
                    </p>

                </div>

            </div>


            <div
                style={{
                    position: "relative",
                    width: "100%",
                    height: "280px"
                }}
            >

                <ResponsiveContainer
                    width="100%"
                    height="100%"
                >

                    <PieChart
                        key={
                            claveActualizacion
                        }
                    >

                        <Pie
                            data={datos}

                            dataKey="valor"

                            nameKey="nombre"

                            cx="50%"
                            cy="50%"

                            innerRadius={75}
                            outerRadius={105}

                            startAngle={90}
                            endAngle={-270}

                            paddingAngle={2}

                            animationDuration={650}
                        >

                            <Cell
                                fill="var(--normal)"
                            />

                            <Cell
                                fill="var(--critico)"
                            />

                        </Pie>


                        <Tooltip
                            formatter={
                                (valor) => [
                                    `${Number(valor).toFixed(2)} %`,
                                    "Porcentaje"
                                ]
                            }

                            contentStyle={{
                                backgroundColor:
                                    "var(--superficie)",

                                border:
                                    "1px solid var(--borde)",

                                borderRadius:
                                    "8px",

                                color:
                                    "var(--texto)"
                            }}

                            labelStyle={{
                                color:
                                    "var(--texto)"
                            }}

                            itemStyle={{
                                color:
                                    "var(--texto)"
                            }}
                        />

                    </PieChart>

                </ResponsiveContainer>


                <div
                    style={{
                        position: "absolute",

                        top: "50%",
                        left: "50%",

                        transform:
                            "translate(-50%, -50%)",

                        display: "flex",
                        flexDirection: "column",

                        alignItems: "center",

                        pointerEvents: "none"
                    }}
                >

                    <strong
                        style={{
                            fontSize: "28px"
                        }}
                    >
                        {
                            normales.toFixed(2)
                        } %
                    </strong>


                    <span
                        style={{
                            marginTop: "5px",

                            color:
                                "var(--texto-secundario)",

                            fontSize: "12px"
                        }}
                    >
                        Normales
                    </span>

                </div>

            </div>


            <div
                style={{
                    display: "flex",

                    justifyContent: "center",

                    gap: "22px",

                    marginTop: "4px"
                }}
            >

                <span
                    style={{
                        color:
                            "var(--texto-secundario)",

                        fontSize: "12px"
                    }}
                >
                    ● Normales:{" "}
                    <strong>
                        {
                            normales.toFixed(2)
                        } %
                    </strong>
                </span>


                <span
                    style={{
                        color:
                            "var(--texto-secundario)",

                        fontSize: "12px"
                    }}
                >
                    ● Fuera del patrón:{" "}
                    <strong>
                        {
                            fueraPatron.toFixed(2)
                        } %
                    </strong>
                </span>

            </div>

        </article>
    );
}


export default GraficaEstadoLecturas;
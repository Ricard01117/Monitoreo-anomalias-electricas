import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from "recharts";

import {
    usarTema
} from "../../contexto/ContextoTema";


function GraficaConsumo({
    lecturas = []
}) {

    const {
        configuracion
    } = usarTema();


    const datos = lecturas
        .slice(
            -20
        )
        .map(
            (lectura) => ({

                hora:
                    new Date(
                        lectura.fecha_hora
                    )
                        .toLocaleTimeString(
                            "es-MX",
                            {
                                hour:
                                    "2-digit",

                                minute:
                                    "2-digit"
                            }
                        ),

                consumo:
                    Number(
                        lectura.consumo
                    ) || 0

            })
        );


    const elementosComunes = (
        <>
            <CartesianGrid
                stroke="var(--borde)"
                strokeDasharray="3 3"
                vertical={false}
            />


            <XAxis
                dataKey="hora"

                tick={{
                    fill:
                        "var(--texto-secundario)",

                    fontSize: 11
                }}

                axisLine={{
                    stroke:
                        "var(--borde)"
                }}

                tickLine={false}
            />


            <YAxis
                tick={{
                    fill:
                        "var(--texto-secundario)",

                    fontSize: 11
                }}

                axisLine={false}

                tickLine={false}
            />


            <Tooltip
                formatter={
                    (valor) => [
                        Number(
                            valor
                        ).toFixed(2),

                        "Consumo"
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
                        "var(--texto)",

                    fontWeight:
                        600
                }}

                itemStyle={{
                    color:
                        "var(--texto)"
                }}
            />
        </>
    );


    function contenidoGrafica() {

        if (
            configuracion
                .tipoGraficaConsumo
            === "area"
        ) {

            return (
                <AreaChart data={datos}>

                    {elementosComunes}

                    <Area
                        type="monotone"

                        dataKey="consumo"

                        stroke="var(--grafica-principal)"

                        fill={
                            configuracion
                                .degradadoGrafica
                                ? "var(--grafica-secundaria)"
                                : "var(--grafica-principal)"
                        }

                        fillOpacity={
                            configuracion
                                .degradadoGrafica
                                ? 0.28
                                : 0.15
                        }

                        strokeWidth={2}
                    />

                </AreaChart>
            );

        }


        if (
            configuracion
                .tipoGraficaConsumo
            === "barras"
        ) {

            return (
                <BarChart data={datos}>

                    {elementosComunes}

                    <Bar
                        dataKey="consumo"

                        fill="var(--grafica-principal)"

                        radius={[
                            5,
                            5,
                            0,
                            0
                        ]}
                    />

                </BarChart>
            );

        }


        return (
            <LineChart data={datos}>

                {elementosComunes}

                <Line
                    type="monotone"

                    dataKey="consumo"

                    stroke="var(--grafica-principal)"

                    strokeWidth={2}

                    dot={false}

                    activeDot={{
                        r: 5
                    }}
                />

            </LineChart>
        );
    }


    return (
        <article className="bloque">

            <div className="bloque__titulo">

                <div>

                    <h3>
                        Consumo reciente
                    </h3>

                    <p>
                        Últimas lecturas registradas
                    </p>

                </div>

            </div>


            <div
                style={{
                    width: "100%",
                    height: "300px"
                }}
            >

                <ResponsiveContainer
                    width="100%"
                    height="100%"
                >

                    {
                        contenidoGrafica()
                    }

                </ResponsiveContainer>

            </div>

        </article>
    );
}


export default GraficaConsumo;
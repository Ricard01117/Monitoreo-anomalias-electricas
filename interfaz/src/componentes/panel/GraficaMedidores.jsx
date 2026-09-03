import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from "recharts";

import {
    usarTema
} from "../../contexto/ContextoTema";


const coloresMulticolor = [
    "#2f6fed",
    "#f04444",
    "#12b981",
    "#f5b700",
    "#875bf7",
    "#13b5d1"
];


function crearDatosDesdeLecturas(
    lecturas
) {

    const grupos = {};


    lecturas.forEach(
        (lectura) => {

            const codigo =
                lectura.codigo_medidor
                ||
                (
                    lectura.medidor_id
                        ? `MED-${String(
                            lectura.medidor_id
                        ).padStart(
                            3,
                            "0"
                        )}`
                        : "Sin medidor"
                );


            if (!grupos[codigo]) {

                grupos[codigo] = {
                    codigo,
                    suma: 0,
                    cantidad: 0
                };

            }


            grupos[codigo].suma +=
                Number(
                    lectura.consumo
                ) || 0;


            grupos[codigo].cantidad +=
                1;

        }
    );


    return Object
        .values(
            grupos
        )
        .map(
            (grupo) => ({

                codigo:
                    grupo.codigo,

                consumo_promedio:
                    grupo.cantidad
                        ? Number(
                            (
                                grupo.suma
                                /
                                grupo.cantidad
                            )
                                .toFixed(2)
                        )
                        : 0

            })
        )
        .sort(
            (a, b) =>
                b.consumo_promedio
                -
                a.consumo_promedio
        )
        .slice(
            0,
            6
        );
}


function GraficaMedidores({
    lecturas = [],
    medidores = []
}) {

    const {
        configuracion
    } = usarTema();


    const datos =
        medidores.length
            ? medidores
                .map(
                    (medidor) => ({

                        codigo:
                            medidor.codigo,

                        consumo_promedio:
                            Number(
                                medidor
                                    .consumo_promedio
                            ) || 0

                    })
                )
                .slice(
                    0,
                    6
                )

            : crearDatosDesdeLecturas(
                lecturas
            );


    const comun = (
        <>
            <CartesianGrid
                stroke="var(--borde)"

                strokeDasharray="3 3"

                vertical={false}
            />


            <XAxis
                dataKey="codigo"

                tick={{
                    fill:
                        "var(--texto-secundario)",

                    fontSize: 11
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

                        "Consumo promedio"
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

                itemStyle={{
                    color:
                        "var(--texto)"
                }}
            />
        </>
    );


    function obtenerGrafica() {

        if (
            configuracion
                .tipoGraficaMedidores
            === "linea"
        ) {

            return (
                <LineChart data={datos}>

                    {comun}

                    <Line
                        type="monotone"

                        dataKey="consumo_promedio"

                        stroke="var(--grafica-principal)"

                        strokeWidth={3}
                    />

                </LineChart>
            );

        }


        if (
            configuracion
                .tipoGraficaMedidores
            === "area"
        ) {

            return (
                <AreaChart data={datos}>

                    {comun}

                    <Area
                        type="monotone"

                        dataKey="consumo_promedio"

                        stroke="var(--grafica-principal)"

                        fill="var(--grafica-secundaria)"

                        fillOpacity={
                            configuracion
                                .degradadoGrafica
                                ? 0.3
                                : 0.15
                        }
                    />

                </AreaChart>
            );

        }


        if (
            configuracion
                .tipoGraficaMedidores
            === "pastel"
        ) {

            return (
                <PieChart>

                    <Pie
                        data={datos}

                        dataKey="consumo_promedio"

                        nameKey="codigo"

                        cx="50%"
                        cy="50%"

                        innerRadius={55}
                        outerRadius={100}

                        paddingAngle={2}
                    >

                        {
                            datos.map(
                                (
                                    dato,
                                    indice
                                ) => (

                                    <Cell
                                        key={
                                            dato.codigo
                                        }

                                        fill={
                                            configuracion
                                                .colorGrafica
                                            === "multicolor"
                                                ? coloresMulticolor[
                                                    indice
                                                    %
                                                    coloresMulticolor
                                                        .length
                                                ]
                                                : "var(--grafica-principal)"
                                        }
                                    />

                                )
                            )
                        }

                    </Pie>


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

                            color:
                                "var(--texto)"
                        }}
                    />

                </PieChart>
            );

        }


        return (
            <BarChart data={datos}>

                {comun}

                <Bar
                    dataKey="consumo_promedio"

                    radius={[
                        6,
                        6,
                        0,
                        0
                    ]}
                >

                    {
                        datos.map(
                            (
                                dato,
                                indice
                            ) => (

                                <Cell
                                    key={
                                        dato.codigo
                                    }

                                    fill={
                                        configuracion
                                            .colorGrafica
                                        === "multicolor"
                                            ? coloresMulticolor[
                                                indice
                                                %
                                                coloresMulticolor
                                                    .length
                                            ]
                                            : "var(--grafica-principal)"
                                    }
                                />

                            )
                        )
                    }

                </Bar>

            </BarChart>
        );
    }


    return (
        <article className="bloque">

            <div className="bloque__titulo">

                <div>

                    <h3>
                        Consumo por medidor
                    </h3>

                    <p>
                        Comparación de consumo promedio
                    </p>

                </div>

            </div>


            {
                datos.length === 0
                    ? (

                        <div className="sin-datos">
                            No existen datos suficientes.
                        </div>

                    )
                    : (

                        <div
                            style={{
                                width:
                                    "100%",

                                height:
                                    "300px"
                            }}
                        >

                            <ResponsiveContainer
                                width="100%"
                                height="100%"
                            >

                                {
                                    obtenerGrafica()
                                }

                            </ResponsiveContainer>

                        </div>

                    )
            }

        </article>
    );
}


export default GraficaMedidores;
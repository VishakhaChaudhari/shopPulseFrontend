import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ChartData,
  ChartOptions,
  ArcElement,
  PointElement,
  LineElement,
  Filler,
} from "chart.js";
import { Bar, Doughnut, Line, Pie } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler
);

const months = ["January", "February", "March", "April", "May", "June", "July"];

interface BarChartProps {
  horizontal?: boolean;
  data_1: number[];
  data_2?: number[];
  title_1: string;
  title_2?: string;
  bgColor_1: string;
  bgColor_2?: string;
  labels?: string[];
  dualAxis?: boolean;
  showLegend?: boolean;
}

export const BarChart = ({
  data_1 = [],
  data_2 = [],
  title_1,
  title_2 = "",
  bgColor_1,
  bgColor_2 = "",
  horizontal = false,
  labels = months,
  dualAxis = false,
  showLegend = false,
}: BarChartProps) => {
  const hasSecondSeries = data_2.length > 0 && Boolean(title_2);

  const options: ChartOptions<"bar"> = {
    responsive: true,
    indexAxis: horizontal ? "y" : "x",
    plugins: {
      legend: {
        display: showLegend,
        position: "top",
        align: "end",
        labels: {
          boxWidth: 12,
          boxHeight: 12,
          padding: 16,
          color: "#64748b",
          font: {
            size: 12,
            weight: 500,
          },
        },
      },
      title: {
        display: false,
      },
    },

    scales: {
      y: {
        beginAtZero: true,
        position: horizontal ? undefined : "left",
        grid: {
          display: false,
        },
      },
      ...(dualAxis && hasSecondSeries && !horizontal
        ? {
            y1: {
              beginAtZero: true,
              position: "right",
              grid: {
                drawOnChartArea: false,
              },
              ticks: {
                precision: 0,
              },
            },
          }
        : {}),
      x: {
        grid: {
          display: false,
        },
      },
    },
  };

  const data: ChartData<"bar", number[], string> = {
    labels,
    datasets: [
      {
        label: title_1,
        data: data_1,
        backgroundColor: bgColor_1,
        barThickness: "flex",
        barPercentage: 1,
        categoryPercentage: dualAxis && hasSecondSeries ? 0.55 : 0.4,
        yAxisID: "y",
      },
      ...(hasSecondSeries
        ? [
            {
              label: title_2,
              data: data_2,
              backgroundColor: bgColor_2,
              barThickness: "flex" as const,
              barPercentage: 1,
              categoryPercentage: dualAxis ? 0.55 : 0.4,
              yAxisID: dualAxis ? "y1" : "y",
            },
          ]
        : []),
    ],
  };

  return <Bar width={horizontal ? "200%" : ""} options={options} data={data} />;
};

interface DoughnutChartProps {
  labels: string[];
  data: number[];
  backgroundColor: string[];
  cutout?: number | string;
  legends?: boolean;
  offset?: number[];
}

export const DoughnutChart = ({
  labels,
  data,
  backgroundColor,
  cutout,
  legends = true,
  offset,
}: DoughnutChartProps) => {
  const doughnutData: ChartData<"doughnut", number[], string> = {
    labels,
    datasets: [
      {
        data,
        backgroundColor,
        borderWidth: 0,
        offset,
      },
    ],
  };

  const doughnutOptions: ChartOptions<"doughnut"> = {
    responsive: true,
    plugins: {
      legend: {
        display: legends,
        position: "bottom",
        labels: {
          padding: 40,
        },
      },
    },
    cutout,
  };

  return <Doughnut data={doughnutData} options={doughnutOptions} />;
};

const GENDER_COLORS = {
  female: "#ff8a8a",
  male: "#4175f5",
};

interface GenderRatioChartProps {
  male: number;
  female: number;
}

export const GenderRatioChart = ({ male, female }: GenderRatioChartProps) => {
  const total = male + female;
  const data = [female, male];

  const genderData: ChartData<"doughnut", number[], string> = {
    labels: ["Female", "Male"],
    datasets: [
      {
        data,
        backgroundColor: [GENDER_COLORS.female, GENDER_COLORS.male],
        borderWidth: 0,
        spacing: 4,
        borderRadius: 8,
      },
    ],
  };

  const genderOptions: ChartOptions<"doughnut"> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "68%",
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: "#fff",
        titleColor: "#111827",
        bodyColor: "#64748b",
        borderColor: "#e5e7eb",
        borderWidth: 1,
        padding: 10,
        displayColors: true,
        callbacks: {
          label(context) {
            const value = context.parsed;
            const sum = (context.dataset.data as number[]).reduce(
              (acc, item) => acc + item,
              0
            );
            const percent = sum ? Math.round((value / sum) * 100) : 0;
            return `${value} (${percent}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="gender-ratio-chart">
      <div className="gender-ratio-chart__canvas">
        <Doughnut data={genderData} options={genderOptions} />
        <div className="gender-ratio-chart__center">
          <strong>{total}</strong>
          <span>Total</span>
        </div>
      </div>
      <ul className="gender-ratio-chart__legend">
        <li>
          <span style={{ backgroundColor: GENDER_COLORS.female }} />
          Female
        </li>
        <li>
          <span style={{ backgroundColor: GENDER_COLORS.male }} />
          Male
        </li>
      </ul>
    </div>
  );
};

interface PieChartProps {
  labels: string[];
  data: number[];
  backgroundColor: string[];
  offset?: number[];
}
export const PieChart = ({
  labels,
  data,
  backgroundColor,
  offset,
}: PieChartProps) => {
  const pieChartData: ChartData<"pie", number[], string> = {
    labels,
    datasets: [
      {
        data,
        backgroundColor,
        borderWidth: 1,
        offset,
      },
    ],
  };

  const pieChartOptions: ChartOptions<"pie"> = {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
    },
  };

  return <Pie data={pieChartData} options={pieChartOptions} />;
};

interface LineChartProps {
  data: number[];
  label: string;
  backgroundColor: string;
  borderColor: string;
  labels?: string[];
}

export const LineChart = ({
  data,
  label,
  backgroundColor,
  borderColor,
  labels = months,
}: LineChartProps) => {
  const options: ChartOptions<"line"> = {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: false,
      },
    },

    scales: {
      y: {
        beginAtZero: true,
        grid: {
          display: false,
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  };

  const lineChartData: ChartData<"line", number[], string> = {
    labels,
    datasets: [
      {
        fill: true,
        label,
        data,
        backgroundColor,
        borderColor,
      },
    ],
  };

  return <Line options={options} data={lineChartData} />;
};

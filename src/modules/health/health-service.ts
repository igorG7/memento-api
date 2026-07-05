import mongoose from "mongoose";
import serviceCloudinary from "../../integrations/cloudinary/service-cloudinary.js";

type TypeStatus = "ok" | "down" | "degraded";

type ResultHealth = {
  status: TypeStatus;
  latency_ms: number;
  error?: string;
  notes?: string;
};

type MonitoredService = {
  name: string;
  critical: boolean;
};

class HealthService {
  private readonly monitoredServices: MonitoredService[] = [
    { name: "cloudinary", critical: true },
    { name: "database", critical: true },
  ];

  ready = async () => {
    const services = await this.getServicesHealth();
    const status = this.getGeneralHealth(services);

    return {
      status,
      timestamp: new Date(),
      services,
    };
  };

  // Calcula a latência de resposta.
  private latencyMs = (start: number) => {
    const end = Date.now();

    const time = end - start;
    const latency = Math.round(time);

    return latency;
  };

  // Checa a saúde dos serviços.
  private healthCloudinary = async (): Promise<ResultHealth> => {
    const start = Date.now();

    try {
      await serviceCloudinary.health();

      return { status: "ok", latency_ms: this.latencyMs(start) };
    } catch (error: any) {
      return {
        status: "down",
        latency_ms: this.latencyMs(start),
        error: error?.message,
      };
    }
  };

  private healthMongo = async (): Promise<ResultHealth> => {
    const start = Date.now();

    try {
      if (!mongoose.connection.db) throw new Error("Conexão com o banco não estabelecida.");

      await mongoose.connection.db.admin().ping();
      return { status: "ok", latency_ms: this.latencyMs(start) };
    } catch (error: any) {
      return {
        status: "down",
        latency_ms: this.latencyMs(start),
        error: error?.message,
      };
    }
  };

  // Normaliza o objeto com todos os serviços contendo status, latência e possíveis erros e notas.
  private getServicesHealth = async (): Promise<Record<string, ResultHealth>> => {
    const healthsChecks = [this.healthCloudinary(), this.healthMongo()];
    const results = await Promise.all(healthsChecks);

    const normalized = results.reduce<Record<string, ResultHealth>>((acc, result, index) => {
      const serviceName = this.monitoredServices[index]?.name;

      acc[serviceName as string] = {
        status: result.status,
        latency_ms: result.latency_ms,
        ...(result.error && { error: result.error }),
        ...(result.notes && { notes: result.notes }),
      };

      return acc;
    }, {});

    return normalized;
  };

  // Define o status de saúde geral da aplicação.
  private getGeneralHealth = (servicesHealth: Record<string, ResultHealth>): TypeStatus => {
    const isCritical = (name: string) =>
      this.monitoredServices.find((service) => service.name === name)?.critical ?? false;

    const hasCriticalDown = Object.entries(servicesHealth).some(
      ([key, value]) => isCritical(key) && value.status === "down",
    );

    const hasNonCriticalDown = Object.entries(servicesHealth).some(
      ([key, value]) => !isCritical(key) && value.status === "down",
    );

    if (hasCriticalDown) return "down";
    if (hasNonCriticalDown) return "degraded";
    return "ok";
  };
}

export default new HealthService();

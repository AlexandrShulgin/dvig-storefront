import { api } from '../instance';
import { useQuery } from '@tanstack/react-query';


export interface VehicleMark {
  id: number;
  label: string;
  slug: string;
  count: number;
  name: string;
  is_domestic: boolean;
}

export interface VehicleModel {
  id: number;
  label: string;
  slug: string;
  count: number;
  mark_id: number;
  name: string;
}

export interface VehicleGeneration {
  id: number;
  label: string;
  slug: string;
  count: number;
  model_id: number;
  name: string;
  number: number;
  from_year: number;
  to_year: number | null;
  years: string;
}

export interface VehicleBody {
  id: number;
  label: string;
  slug: string;
  count: number;
  code: string;
  body_type: string;
  is_any: boolean;
  generation_id?: number;
}

export interface VehicleEngineDetail {
  id: number;
  label: string;
  slug: string;
  count: number;
  code: string;
  volume_l: string;
  fuel: string;
  fuel_label: string;
  modification_ids: number[];
  generation_id?: number;
}

export interface VehicleEngine {
  key: string;
  label: string;
  count: number;
  engines: VehicleEngineDetail[];
  genId?: number;
}

export interface VehicleComplectation {
  id: number;
  label: string;
  slug: string;
  count: number;
  drom_id: number;
  modification_id: number;
  body_id: number;
  engine_id: number;
  transmission: string;
  transmission_label: string;
  drive: string;
  drive_label: string;
  power_hp: number;
  specifications: Record<string, unknown>;
}


export const getVehicleMarks = async (is_domestic?: boolean | null): Promise<VehicleMark[]> => {
  const params: Record<string, unknown> = {};
  if (is_domestic !== undefined && is_domestic !== null) params.is_domestic = is_domestic;
  const { data } = await api.get<VehicleMark[]>('/vehicle/marks', { params });
  return data;
};

export const getVehicleModels = async (mark_id: number): Promise<VehicleModel[]> => {
  const { data } = await api.get<VehicleModel[]>('/vehicle/models', { params: { mark_id } });
  return data;
};

export const getVehicleGenerations = async (model_id: number): Promise<VehicleGeneration[]> => {
  const { data } = await api.get<VehicleGeneration[]>('/vehicle/generations', { params: { model_id } });
  return data;
};

export const getVehicleBodies = async (generation_id: number): Promise<VehicleBody[]> => {
  const { data } = await api.get<VehicleBody[]>('/vehicle/bodies', { params: { generation_id } });
  return data;
};

export type VehicleBodyWithGen = VehicleBody & { generation_id?: number; genName?: string };

export const getVehicleBodiesByModel = async (model_id: number): Promise<VehicleBodyWithGen[]> => {
  const generations = await getVehicleGenerations(model_id);
  if (!generations || generations.length === 0) return [];
  const bodiesNested = await Promise.all(
    generations.map(async (gen) => {
      try {
        const bodies = await getVehicleBodies(gen.id);
        return bodies.map((b) => ({ ...b, generation_id: gen.id, genName: gen.name || gen.label }));
      } catch {
        return [];
      }
    })
  );
  return bodiesNested.flat();
};

export const getVehicleEngines = async (generation_id: number, body_id?: number | null): Promise<VehicleEngine[]> => {
  const params: Record<string, unknown> = { generation_id };
  if (body_id) params.body_id = body_id;
  const { data } = await api.get<VehicleEngine[]>('/vehicle/engines', { params });
  return data;
};

export const getVehicleEnginesByModel = async (model_id: number, body_id?: number | null): Promise<VehicleEngine[]> => {
  const generations = await getVehicleGenerations(model_id);
  if (!generations || generations.length === 0) return [];
  const enginesNested = await Promise.all(
    generations.map(async (gen) => {
      try {
        const engines = await getVehicleEngines(gen.id, body_id);
        return engines.map((e) => ({
          ...e,
          genId: gen.id,
          engines: (e.engines || []).map((detail) => ({ ...detail, generation_id: gen.id }))
        }));
      } catch {
        return [];
      }
    })
  );
  return enginesNested.flat();
};

export const getVehicleComplectations = async (
  generation_id: number,
  engine_id: number,
  body_id?: number | null,
  include_specifications?: boolean
): Promise<VehicleComplectation[]> => {
  const params: Record<string, unknown> = { generation_id, engine_id };
  if (body_id) params.body_id = body_id;
  if (include_specifications) params.include_specifications = include_specifications;
  const { data } = await api.get<VehicleComplectation[]>('/vehicle/complectations', { params });
  return data;
};


export const useGetVehicleMarks = (is_domestic?: boolean | null, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['vehicle', 'marks', is_domestic],
    queryFn: () => getVehicleMarks(is_domestic),
    enabled,
  });
};

export const useGetVehicleModels = (mark_id?: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['vehicle', 'models', mark_id],
    queryFn: () => getVehicleModels(mark_id!),
    enabled: enabled && !!mark_id,
  });
};

export const useGetVehicleGenerations = (model_id?: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['vehicle', 'generations', model_id],
    queryFn: () => getVehicleGenerations(model_id!),
    enabled: enabled && !!model_id,
  });
};

export const useGetVehicleBodies = (generation_id?: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['vehicle', 'bodies', generation_id],
    queryFn: () => getVehicleBodies(generation_id!),
    enabled: enabled && !!generation_id,
  });
};

export const useGetVehicleBodiesByModel = (model_id?: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['vehicle', 'bodiesByModel', model_id],
    queryFn: () => getVehicleBodiesByModel(model_id!),
    enabled: enabled && !!model_id,
  });
};

export const useGetVehicleEngines = (generation_id?: number, body_id?: number | null, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['vehicle', 'engines', generation_id, body_id],
    queryFn: () => getVehicleEngines(generation_id!, body_id),
    enabled: enabled && !!generation_id,
  });
};

export const useGetVehicleEnginesByModel = (
  model_id?: number,
  body_id?: number | null,
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: ['vehicle', 'enginesByModel', model_id, body_id],
    queryFn: () => getVehicleEnginesByModel(model_id!, body_id),
    enabled: enabled && !!model_id,
  });
};

export const useGetVehicleComplectations = (
  generation_id?: number,
  engine_id?: number,
  body_id?: number | null,
  include_specifications?: boolean,
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: ['vehicle', 'complectations', generation_id, engine_id, body_id, include_specifications],
    queryFn: () => getVehicleComplectations(generation_id!, engine_id!, body_id, include_specifications),
    enabled: enabled && !!generation_id && !!engine_id,
  });
};

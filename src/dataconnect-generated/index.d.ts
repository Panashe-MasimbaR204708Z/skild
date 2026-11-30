import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, ExecuteQueryOptions, MutationRef, MutationPromise, DataConnectSettings } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;
export const dataConnectSettings: DataConnectSettings;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface CreateSkillData {
  skill_insert: Skill_Key;
}

export interface CreateSkillVariables {
  authorId: string;
  title: string;
  description: string;
  tags: string[];
  installCommand: string;
  promptConfig: string;
  usageExample: string;
}

export interface GetSkillByIdData {
  skill?: {
    id: UUIDString;
    title: string;
    description: string;
    tags: string[];
    createdAt: TimestampString;
    installCommand: string;
    promptConfig: string;
    usageExample: string;
    author: {
      username?: string | null;
      clerkid: string;
      imageUrl?: string | null;
      email: string;
    } & User_Key;
  } & Skill_Key;
}

export interface GetSkillByIdVariables {
  id: UUIDString;
}

export interface GetSkillsData {
  skills: ({
    id: UUIDString;
    title: string;
    description: string;
    tags: string[];
    createdAt: TimestampString;
    installCommand: string;
    author: {
      username?: string | null;
      clerkid: string;
      imageUrl?: string | null;
      email: string;
    } & User_Key;
  } & Skill_Key)[];
}

export interface GetSkillsVariables {
  searchTerm?: string | null;
  limit?: number | null;
}

export interface Skill_Key {
  id: UUIDString;
  __typename?: 'Skill_Key';
}

export interface UpsertUserData {
  user_upsert: User_Key;
}

export interface UpsertUserVariables {
  clerkid: string;
  email: string;
  username?: string | null;
  imageUrl?: string | null;
}

export interface User_Key {
  clerkid: string;
  __typename?: 'User_Key';
}

interface GetSkillsRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: GetSkillsVariables): QueryRef<GetSkillsData, GetSkillsVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: GetSkillsVariables): QueryRef<GetSkillsData, GetSkillsVariables>;
  operationName: string;
}
export const getSkillsRef: GetSkillsRef;

export function getSkills(vars?: GetSkillsVariables, options?: ExecuteQueryOptions): QueryPromise<GetSkillsData, GetSkillsVariables>;
export function getSkills(dc: DataConnect, vars?: GetSkillsVariables, options?: ExecuteQueryOptions): QueryPromise<GetSkillsData, GetSkillsVariables>;

interface GetSkillByIdRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetSkillByIdVariables): QueryRef<GetSkillByIdData, GetSkillByIdVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetSkillByIdVariables): QueryRef<GetSkillByIdData, GetSkillByIdVariables>;
  operationName: string;
}
export const getSkillByIdRef: GetSkillByIdRef;

export function getSkillById(vars: GetSkillByIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetSkillByIdData, GetSkillByIdVariables>;
export function getSkillById(dc: DataConnect, vars: GetSkillByIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetSkillByIdData, GetSkillByIdVariables>;

interface CreateSkillRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateSkillVariables): MutationRef<CreateSkillData, CreateSkillVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateSkillVariables): MutationRef<CreateSkillData, CreateSkillVariables>;
  operationName: string;
}
export const createSkillRef: CreateSkillRef;

export function createSkill(vars: CreateSkillVariables): MutationPromise<CreateSkillData, CreateSkillVariables>;
export function createSkill(dc: DataConnect, vars: CreateSkillVariables): MutationPromise<CreateSkillData, CreateSkillVariables>;

interface UpsertUserRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpsertUserVariables): MutationRef<UpsertUserData, UpsertUserVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpsertUserVariables): MutationRef<UpsertUserData, UpsertUserVariables>;
  operationName: string;
}
export const upsertUserRef: UpsertUserRef;

export function upsertUser(vars: UpsertUserVariables): MutationPromise<UpsertUserData, UpsertUserVariables>;
export function upsertUser(dc: DataConnect, vars: UpsertUserVariables): MutationPromise<UpsertUserData, UpsertUserVariables>;


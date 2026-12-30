// using literal strings instead of numbers so that it's easier to inspect
// debugger events

export enum TrackOpTypes {
  GET = 'get',
  HAS = 'has',
  ITERATE = 'iterate',
}

export enum TriggerOpTypes {
  SET = 'set',
  ADD = 'add',
  DELETE = 'delete',
  CLEAR = 'clear',
}

export enum ReactiveFlags {
  SKIP = '__av_skip',
  IS_REACTIVE = '__av_isReactive',
  IS_READONLY = '__av_isReadonly',
  IS_SHALLOW = '__av_isShallow',
  RAW = '__av_raw',
  IS_REF = '__av_isRef',
}

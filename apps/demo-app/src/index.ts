import { Effect } from 'effect'

import { MathService } from '@packages/sample-lib-one'

const program = Effect.gen(function* () {
  const mathService = yield* MathService
  const result = yield* mathService.add(2, 3)
  yield* Effect.log(`Result of addition: ${result}`)
}).pipe(Effect.provide(MathService.Default))

await Effect.runPromise(program)

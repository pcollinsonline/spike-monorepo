import { Effect } from 'effect'

interface MathServiceContract {
  add: (a: number, b: number) => Effect.Effect<number>
}

export class MathService extends Effect.Service<MathService>()('MathService', {
  effect: Effect.gen(function* () {
    yield* Effect.log('Constructed Math Service')
    const add = Effect.fn('MathService.add')(function* (a: number, b: number) {
      yield* Effect.log(`Adding numbers`, {a, b})
      return a+b
    })

    return {
      add: (a: number, b: number) =>
        add(a, b).pipe(
          Effect.annotateLogs({
            service: 'MathService.add',
          }),
        ),
    } satisfies MathServiceContract
  })
}) {}

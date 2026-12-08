interface Sized {
  readonly columns?: number;
}

export class OmpTerminalWidth implements Sized {
  constructor(
    private readonly activeDriver: () => Sized | null,
    private readonly stdout: Sized,
  ) {}

  get columns(): number | undefined {
    return this.activeDriver()?.columns ?? this.stdout.columns;
  }
}

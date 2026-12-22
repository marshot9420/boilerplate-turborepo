import {
  availableGenerators,
  generateComponent,
  generateDomain,
  generateEntity,
  generateFeature,
  generateView,
  isGeneratorType,
} from "./generators";

function printHelp() {
  console.info(`
Usage:
  pnpm generate <type> <name> [options]

Examples:
  pnpm generate domain order
  pnpm generate domain order --repository

  pnpm generate component order-panel --target all --category display
  pnpm generate component tracking-number --target web --category inputs
  pnpm generate component order-field --target admin --category form

  pnpm generate entity order-status-badge --app admin --domain order
  pnpm generate entity product-card --app web --domain product

  pnpm generate feature update-profile --app web --domain user --ui update-profile-form
  pnpm generate feature register-order --app web --domain order --ui register-order-dialog
  pnpm generate feature approve-order --app admin --domain order --ui approve-order-button

  pnpm generate view order-list-view --app admin --domain order
  pnpm generate view order-detail-view --app admin --domain order
  pnpm generate view my-profile-view --app web --domain user

Domain options:
  --repository
    Generate the database repository and repository integration test.

Available generators:
  ${availableGenerators.join(", ")}
`);
}

async function main() {
  const [, , type, name, ...args] = process.argv;

  if (!type || type === "--help" || type === "-h") {
    printHelp();
    return;
  }

  if (!name || name.startsWith("-")) {
    printHelp();
    process.exitCode = 1;
    return;
  }

  if (!isGeneratorType(type)) {
    console.error(`[generators] unsupported generator type: ${type}`);
    printHelp();
    process.exitCode = 1;
    return;
  }

  if (type === "domain") {
    if (args.some((arg) => arg !== "--repository")) {
      throw new Error("[domain] only --repository is supported.");
    }

    await generateDomain({
      name,
      repository: args.includes("--repository"),
    });

    return;
  }

  if (type === "component") {
    await generateComponent({
      name,
      args,
    });

    return;
  }

  if (type === "entity") {
    await generateEntity({
      name,
      args,
    });

    return;
  }

  if (type === "feature") {
    await generateFeature({
      name,
      args,
    });

    return;
  }

  if (type === "view") {
    await generateView({
      name,
      args,
    });

    return;
  }

  console.error(`[generators] ${type} generator is not implemented yet.`);
  process.exitCode = 1;
}

await main();

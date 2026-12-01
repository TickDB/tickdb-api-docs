// The separate console example is visible before the playground initializes.
// Keep Mintlify's generated cURL and SDK tabs available for edited requests.
export function addRequestExamples(spec) {
  for (const [route, { get }] of Object.entries(spec.paths)) {
    if (!get) continue;
    const required = (get.parameters ?? [])
      .map(parameter => parameter.$ref ? spec.components.parameters[parameter.$ref.split('/').at(-1)] : parameter)
      .filter(parameter => parameter.required);
    if (!required.length) continue;

    let pathname = route;
    const query = new URLSearchParams();
    const options = [];
    for (const parameter of required) {
      const value = parameter.example ?? parameter.schema?.examples?.[0] ?? parameter.schema?.example;
      if (value == null) throw new Error(`${route}: missing request example for ${parameter.name}`);
      if (parameter.in === 'query') query.set(parameter.name, value);
      if (parameter.in === 'path') pathname = pathname.replace(`{${parameter.name}}`, encodeURIComponent(value));
      if (parameter.in === 'header') {
        if (parameter.name.toLowerCase() === 'accept-encoding') options.push('--compressed');
        options.push(`--header '${parameter.name}: ${value}'`);
      }
    }

    const url = new URL(pathname, spec.servers[0].url);
    url.search = query.toString();
    const source = [
      `curl --url '${url.href}'`,
      ...options,
      '--header "X-API-Key: $TICKDB_API_KEY"',
    ].join(' \\\n  ');
    get['x-codeSamples'] = [{ lang: 'console', source }, ...(get['x-codeSamples'] ?? [])];
  }
}

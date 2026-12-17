# ChatGPT plugin package

Package for the ChatGPT plugin directory. The tools run on the same server as the Claude connector (`https://spritzconsulting.com/mcp`).

`python build.py` checks the OpenAI limits and writes `spritz-game-publishing-tools.zip` (not in git).

The name is "Game publishing tools - Spritz" because OpenAI allows 30 characters. The Claude listing uses the full "Game publishing tools - Spritz Consulting".

## Submit

1. Verify your identity at https://platform.openai.com/settings/organization/general. The directory shows the verified name.
2. Use a project with global data residency. Projects with EU data residency cannot submit an MCP server.
3. Open https://platform.openai.com/plugins, select "Upload new or existing plugin" and upload the ZIP.
4. Under MCPs, select Connect. The portal shows a domain token. Publish it as plain text, with nothing else, at `https://spritzconsulting.com/.well-known/openai-apps-challenge`. Jekyll skips folders that start with a dot, so `.well-known` must be added to `include:` in `_config.yml`.
5. Record the video, add its link as `review.demo_recording_url` in `plugin.json`, rebuild and upload again.
6. Select "Submit for review" and complete the attestations. After approval, select Publish.

## Video walkthrough

Add the server to ChatGPT as a custom connector, then record the screen while you run the test prompts in `plugin.json` in this order. Show the tool call and the answer each time.

1. Show the connector and its seven tools.
2. Run the five positive prompts, each in a new chat.
3. Run the three negative prompts. ChatGPT should answer without calling a tool.

Upload the video as unlisted on YouTube. Do not show paid services or prices of the site.

## Rules to keep

- The listing cannot advertise pricing, subscriptions, discounts or paid digital services, so leave Steam Analysis out of it.
- If a tool's output changes, check the figures in the positive test cases.
- The positive cases use 16 September 2027. Move the date when it gets close.

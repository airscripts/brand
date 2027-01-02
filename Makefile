.PHONY: precommit

precommit:
	pnpm verify
	cd brand-web && pnpm verify

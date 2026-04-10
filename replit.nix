{ pkgs }:

let
  runtime = pkgs.nodejs_22;

  includeCommonTools = true;

  commonTools = with pkgs; [
    bash
    curl
    git
    jq
  ];

  extraDeps = [
  ];
in
{
  deps =
    [ runtime ]
    ++ (if includeCommonTools then commonTools else [ ])
    ++ extraDeps;
}
